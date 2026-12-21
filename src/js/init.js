function init() {
  data = load();
  data.settings.mode = 'beides'; // bei jedem Laden, damit nicht unbemerkt nur Mal geübt wird
  $('rows').innerHTML = Array.from({ length: 10 }, (_, i) => `<button data-row="${i + 1}">${i + 1}</button>`).join('');
  renderStart();
  for (const ufer of [$('brand'), document.querySelector('#help .ufer')]) {
    const tier = $('tier').cloneNode(true);
    tier.removeAttribute('id');
    ufer.prepend(document.querySelector('.szene').cloneNode(true));
    ufer.append(tier);
  }

  $('mode').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    data.settings.mode = b.dataset.mode; save(); renderStart();
  });
  $('len').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    data.settings.len = +b.dataset.len; save(); renderStart();
  });
  $('rows').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = +b.dataset.row, rows = data.settings.rows;
    if (rows.includes(r)) { if (rows.length > 1) rows.splice(rows.indexOf(r), 1); }
    else { rows.push(r); rows.sort((x, y) => x - y); }
    save(); renderStart();
  });
  $('go').addEventListener('click', startRound);
  $('again').addEventListener('click', startRound);
  $('done').addEventListener('click', () => { renderStart(); show('start'); });
  $('quit').addEventListener('click', quit);
  // Ganzer Kopf als Tippfläche, Tastatur über #toBild.
  $('brand').addEventListener('click', () => showBild(null));
  $('bildArt').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    bildKind = b.dataset.art; renderBild();
  });
  $('bild').addEventListener('click', e => {
    const b = e.target.closest('button'); if (b) tippBild(b);
  });
  $('toStats').addEventListener('click', openStats);
  $('toDaten').addEventListener('click', () => { openStats(); $('daten').scrollIntoView(); });
  $('back').addEventListener('click', () => show('start'));
  $('toHelp').addEventListener('click', () => { show('help'); $('help').scrollTop = 0; });
  $('ton').addEventListener('click', () => {
    if (data.settings.stumm) delete data.settings.stumm; else data.settings.stumm = true;
    save(); renderStart(); klangWecken(); spieleKlang(true); // zum Anhören beim Einschalten
  });
  $('helpBack').addEventListener('click', () => show('start'));
  $('more').addEventListener('click', () => { sessShown += 30; renderStats(); });
  $('moreDays').addEventListener('click', () => { daysShown += 30; renderStats(); });

  for (const [pad, fn, attr] of [[$('pad'), key, 'k'], [$('tpad'), tkey, 't']]) {
    // pointerdown statt click: zählt sofort beim Aufsetzen, auch bei überlappenden Fingern.
    pad.addEventListener('pointerdown', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      e.preventDefault();
      b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
      fn(b.dataset[attr], e.timeStamp);
    });
    // Nur Tastatur-/Screenreader-Aktivierung (detail 0); Zeiger liefen schon über pointerdown.
    pad.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b && e.detail === 0) fn(b.dataset[attr], e.timeStamp);
    });
    pad.addEventListener('contextmenu', e => e.preventDefault());
  }
  // Zurück-Geste oder -Taste: zum Start, mitten in der Runde wie ✕.
  addEventListener('popstate', () => {
    if (history.state === 'offen') history.back(); // Vorwärts vom Start: Den Bildschirm gibt es nicht mehr.
    else if ($('start').hidden) quit();
  });
  if (history.state === 'offen') history.back(); // neu geladen, der Eintrag von vorher ist noch da
  // Anderer Tab hat gespeichert: neu laden, sonst überschreibt dieser Tab dessen Stand mit seinem alten.
  addEventListener('storage', e => { if (e.key === STORE) location.reload(); });
  // Per Zurück aus dem Zwischenspeicher des Browsers geholt: Das storage-Ereignis kam dort nicht an.
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  addEventListener('keydown', e => {
    if (!Q || $('quiz').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    // Gehaltenes Enter würde einen Knopf mit Fokus sonst immer wieder auslösen.
    if (e.repeat) { if (e.key === 'Enter') e.preventDefault(); return; }
    if (Q.cur?.want) {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); tkey(e.key === '0' ? '10' : e.key, e.timeStamp); }
      else if (e.key === 'Enter' && !e.target.closest('#quiz button')) { e.preventDefault(); tkey('ok', e.timeStamp); }
      return;
    }
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); key(e.key, e.timeStamp); }
    else if (e.key === 'Backspace') { e.preventDefault(); key('back', e.timeStamp); }
  });
  document.addEventListener('visibilitychange', () => {
    if (!Q) return;
    if (document.visibilityState === 'hidden') {
      if (Q.cur) Q.cur.hidden = true;
      Q.hidden.push([Date.now()]);
    } else {
      const h = Q.hidden[Q.hidden.length - 1];
      if (h && h.length === 1) h.push(Date.now());
    }
  });

  $('kind').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    statKind = b.dataset.kind; selKey = null;
    $('detail').innerHTML = '<span class="muted">Tippe auf ein Feld für Details.</span>';
    renderStats();
  });
  $('grid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    selKey = b.dataset.key; renderStats();
    $('detail').scrollIntoView({ block: 'nearest' });
  });
  const ersetzeStand = v => {
    if (!ersetze(v)) return alert('Nichts geändert: Der bisherige Stand ließ sich nicht aufheben. Bitte den Browser ganz schließen und neu öffnen.');
    selKey = null; renderStart(); renderStats();
  };
  $('export').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = `einmaleinsomat-${dayKey(Date.now())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('import').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const v = parseStored(await f.text());
    if (!v) return alert('Diese Datei ist keine gültige Einmal-Eins-O-Mat-Sicherung.');
    if (!confirm('Alle aktuellen Übungsdaten durch die Datei ersetzen?')) return;
    ersetzeStand(v);
  });
  $('restore').addEventListener('click', () => {
    let v = null, tag = '';
    try { v = parseStored(localStorage.getItem(BACKUP)); tag = localStorage.getItem(BACKUP + '.tag') || ''; } catch {}
    if (!v) return alert('Die Sicherung ist nicht lesbar.');
    if (!confirm(`Stand vom Beginn des ${tag.split('-').reverse().join('.')} zurückholen? Er ersetzt den aktuellen, alles danach Geübte fehlt dann.`)) return;
    ersetzeStand(v);
  });
  $('undo').addEventListener('click', () => {
    const staende = vorigeStaende();
    if (!staende.length) return alert('Der vorige Stand ist nicht lesbar.');
    // Zwei aufgehobene Stände (größter und kleinerer): nacheinander anbieten, der zuletzt geübte zuerst.
    for (const [i, s] of staende.entries()) {
      const wann = s.wann ? `zuletzt geübt am ${ddmm(s.wann)}` : 'ohne Übungen';
      const weiter = i < staende.length - 1 ? ' „Abbrechen“ zeigt den anderen aufgehobenen Stand.' : '';
      if (confirm(`Stand ${wann}, ${s.n} Antworten, wieder einsetzen? Er ersetzt den aktuellen.${weiter}`)) return ersetzeStand(s.v);
    }
  });
  $('wipe').addEventListener('click', () => {
    if (confirm('Wirklich alle Übungsdaten löschen?')) ersetzeStand(empty());
  });
}
