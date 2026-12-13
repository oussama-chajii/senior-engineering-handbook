// Clean monochrome-first SVG charts with semantic status colors only

export function renderDonutChart({ segments, centerValue, centerLabel, size = 156 }) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  let offset = 0;

  const arcs = segments
    .filter((s) => s.value > 0)
    .map((seg) => {
      const len = (seg.value / total) * c;
      const dash = `${len.toFixed(2)} ${(c - len).toFixed(2)}`;
      const currentOffset = offset;
      offset += len;
      return `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${stroke}" stroke-dasharray="${dash}" stroke-dashoffset="${(-currentOffset).toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})" />`;
    })
    .join('');

  return `
    <div style="display:flex;justify-content:center;align-items:center;position:relative;margin:8px 0 12px;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${centerLabel}: ${centerValue}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="${stroke}" />
        ${arcs}
      </svg>
      <div style="position:absolute;text-align:center;">
        <div class="mono" style="font-size:22px;font-weight:700;line-height:1.1;">${centerValue}</div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${centerLabel}</div>
      </div>
    </div>
  `;
}

export function renderWeeklyHoursChart(sessions, minTarget = 10, maxTarget = 12) {
  const byWeek = new Map();
  for (const s of sessions) {
    const d = new Date(`${s.date}T00:00:00`);
    if (Number.isNaN(d.getTime())) continue;
    const day = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - day);
    const wk = d.toISOString().slice(5, 10);
    byWeek.set(wk, (byWeek.get(wk) || 0) + Number(s.hours || 0));
  }

  const entries = Array.from(byWeek.entries()).slice(-7);
  if (entries.length === 0) {
    return `<div class="empty-state"><p>Log study sessions to see weekly hours against your ${minTarget}–${maxTarget}h goal.</p></div>`;
  }

  const width = 440;
  const height = 156;
  const padTop = 18;
  const padBottom = 24;
  const chartH = height - padTop - padBottom;
  const maxVal = Math.max(maxTarget + 2, ...entries.map(([, v]) => v));

  const yFor = (v) => padTop + chartH - (v / maxVal) * chartH;
  const minY = yFor(minTarget);
  const maxY = yFor(maxTarget);

  const barSlot = (width - 36) / entries.length;
  const barW = Math.min(30, barSlot * 0.52);

  const bars = entries
    .map(([label, val], i) => {
      const x = 22 + i * barSlot + (barSlot - barW) / 2;
      const y = yFor(val);
      const h = Math.max(3, padTop + chartH - y);
      const color = val >= minTarget ? '#10b981' : '#3b82f6';
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${color}" />
        <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5" font-family="var(--font-mono)">${val}h</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 7}" text-anchor="middle" fill="var(--text-muted)" font-size="10">${label}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Weekly study hours">
      <line x1="18" y1="${minY.toFixed(1)}" x2="${width - 10}" y2="${minY.toFixed(1)}" stroke="#f59e0b" stroke-dasharray="4 4" stroke-opacity="0.5" />
      <text x="${width - 12}" y="${(minY - 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="9.5">${minTarget}h min</text>
      <line x1="18" y1="${maxY.toFixed(1)}" x2="${width - 10}" y2="${maxY.toFixed(1)}" stroke="#10b981" stroke-dasharray="4 4" stroke-opacity="0.45" />
      <text x="${width - 12}" y="${(maxY - 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="9.5">${maxTarget}h max</text>
      ${bars}
    </svg>
  `;
}

export function renderSkillRadarChart(axes, size = 250) {
  const width = Math.round(size * 1.48);
  const height = Math.round(size * 1.06);
  const cx = width / 2;
  const cy = height / 2 + 4;
  const maxR = size * 0.31;
  const n = axes.length;
  const angleFor = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;

  const rings = [0.25, 0.5, 0.75, 1]
    .map((scale) => {
      const pts = axes
        .map((_, i) => {
          const a = angleFor(i);
          return `${(cx + Math.cos(a) * maxR * scale).toFixed(1)},${(cy + Math.sin(a) * maxR * scale).toFixed(1)}`;
        })
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,${scale === 1 ? '0.26' : '0.13'})" stroke-width="1" />`;
    })
    .join('');

  const spokes = axes
    .map((_, i) => {
      const a = angleFor(i);
      const x2 = cx + Math.cos(a) * maxR;
      const y2 = cy + Math.sin(a) * maxR;
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
    })
    .join('');

  const dataPts = axes
    .map((ax, i) => {
      const a = angleFor(i);
      const r = maxR * (Math.max(4, Math.min(100, ax.value)) / 100);
      return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
    })
    .join(' ');

  const dots = axes
    .map((ax, i) => {
      const a = angleFor(i);
      const r = maxR * (Math.max(4, Math.min(100, ax.value)) / 100);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#3b82f6" stroke="#0f1219" stroke-width="1.5"><title>${ax.label}: ${ax.value}% (${ax.detail})</title></circle>`;
    })
    .join('');

  const labels = axes
    .map((ax, i) => {
      const a = angleFor(i);
      const labelR = maxR + 18;
      const x = cx + Math.cos(a) * labelR;
      const y = cy + Math.sin(a) * labelR;
      const anchor = Math.abs(Math.cos(a)) < 0.2 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
      const yOffset = Math.sin(a) < -0.5 ? -8 : Math.sin(a) > 0.5 ? 6 : 0;
      return `
        <text x="${x.toFixed(1)}" y="${(y + yOffset - 3).toFixed(1)}" text-anchor="${anchor}" fill="var(--text-primary)" font-size="11.5" font-weight="600">${ax.label}</text>
        <text x="${x.toFixed(1)}" y="${(y + yOffset + 11).toFixed(1)}" text-anchor="${anchor}" fill="var(--text-muted)" font-size="11" font-family="var(--font-mono)">${ax.value}%</text>
      `;
    })
    .join('');

  return `
    <div style="display:flex;justify-content:center;align-items:center;padding:4px 0;">
      <svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:340px;height:auto;overflow:visible;" role="img" aria-label="5-axis senior skill radar">
        ${rings}
        ${spokes}
        <polygon points="${dataPts}" fill="rgba(59,130,246,0.22)" stroke="#3b82f6" stroke-width="2" />
        ${dots}
        ${labels}
      </svg>
    </div>
  `;
}

export function renderPhaseBars(phaseStats) {
  return phaseStats
    .map((p) => {
      const donePct = p.total ? (p.done / p.total) * 100 : 0;
      const gapPct = p.total ? (p.gap / p.total) * 100 : 0;
      return `
        <div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;gap:8px;">
            <span style="font-weight:500;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              Phase ${p.number} · ${p.title}${p.optional ? ' <span class="text-muted">(optional)</span>' : ''}
            </span>
            <span class="mono text-secondary" style="flex-shrink:0;">${p.done}/${p.total} (${p.percent}%)</span>
          </div>
          <div class="progress-track" style="display:flex;">
            <div style="width:${donePct.toFixed(1)}%;background:var(--success);height:100%;"></div>
            <div style="width:${gapPct.toFixed(1)}%;background:var(--warning);height:100%;"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function toLocalIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function renderActivityHeatmap(sessions, weeks = 26) {
  const byDate = new Map();
  const countByDate = new Map();
  for (const s of sessions || []) {
    if (!s.date) continue;
    byDate.set(s.date, (byDate.get(s.date) || 0) + Number(s.hours || 0));
    countByDate.set(s.date, (countByDate.get(s.date) || 0) + 1);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = toLocalIso(today);
  // Align start to Monday of (weeks - 1) weeks ago (Mon=0..Sun=6)
  const dow = (today.getDay() + 6) % 7;
  const start = new Date(today);
  start.setDate(today.getDate() - dow - (weeks - 1) * 7);

  const cell = 14;
  const gap = 4;
  const step = cell + gap;
  const padLeft = 32;
  const padTop = 20;
  const width = padLeft + weeks * step + 4;
  const height = padTop + 7 * step + 4;

  const levels = [
    { label: '0h', fill: 'rgba(148, 163, 184, 0.11)', stroke: 'rgba(148, 163, 184, 0.08)' },
    { label: '<1h', fill: 'rgba(16, 185, 129, 0.28)', stroke: 'rgba(16, 185, 129, 0.25)' },
    { label: '1–2h', fill: 'rgba(16, 185, 129, 0.55)', stroke: 'rgba(16, 185, 129, 0.45)' },
    { label: '2–3h', fill: 'rgba(16, 185, 129, 0.80)', stroke: 'rgba(16, 185, 129, 0.65)' },
    { label: '3h+', fill: '#10b981', stroke: '#34d399' },
  ];

  const levelFor = (hrs) => {
    if (hrs <= 0) return levels[0];
    if (hrs < 1) return levels[1];
    if (hrs < 2) return levels[2];
    if (hrs < 3) return levels[3];
    return levels[4];
  };

  const rects = [];
  const monthLabels = [];
  let lastMonth = -1;
  let lastLabelWeek = -99;
  let activeDays = 0;
  let activeWeeks = 0;
  let totalRangeHours = 0;
  let bestDayHours = 0;

  for (let w = 0; w < weeks; w++) {
    let weekHasActivity = false;
    for (let d = 0; d < 7; d++) {
      const cur = new Date(start);
      cur.setDate(start.getDate() + w * 7 + d);
      const isFuture = cur > today;
      const iso = toLocalIso(cur);
      const hrs = isFuture ? 0 : byDate.get(iso) || 0;
      const cnt = isFuture ? 0 : countByDate.get(iso) || 0;
      const x = padLeft + w * step;
      const y = padTop + d * step;

      if (d === 0 && cur.getMonth() !== lastMonth) {
        lastMonth = cur.getMonth();
        if (w - lastLabelWeek >= 2) {
          lastLabelWeek = w;
          const mLabel = cur.toLocaleString('en-US', { month: 'short' });
          monthLabels.push(
            `<text x="${x}" y="12" fill="var(--text-muted)" font-size="10.5" font-weight="500">${mLabel}</text>`
          );
        }
      }

      if (hrs > 0) {
        activeDays++;
        weekHasActivity = true;
        totalRangeHours += hrs;
        if (hrs > bestDayHours) bestDayHours = hrs;
      }

      const isToday = iso === todayIso;
      if (isFuture) {
        rects.push(
          `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="rgba(148, 163, 184, 0.04)" stroke="rgba(148, 163, 184, 0.06)" stroke-width="1"></rect>`
        );
      } else {
        const lv = levelFor(hrs);
        const stroke = isToday ? 'var(--accent)' : lv.stroke;
        const sw = isToday ? 1.5 : 1;
        const titleText =
          hrs > 0
            ? `${iso}: ${Number(hrs.toFixed(1))}h (${cnt} ${cnt === 1 ? 'session' : 'sessions'})`
            : `${iso}: No session`;
        rects.push(
          `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${lv.fill}" stroke="${stroke}" stroke-width="${sw}"><title>${titleText}</title></rect>`
        );
      }
    }
    if (weekHasActivity) activeWeeks++;
  }

  const dayLabels = [
    [0, 'Mon'],
    [2, 'Wed'],
    [4, 'Fri'],
  ]
    .map(
      ([row, lbl]) =>
        `<text x="0" y="${padTop + row * step + 10.5}" fill="var(--text-muted)" font-size="9.5">${lbl}</text>`
    )
    .join('');

  const avgSession =
    activeDays > 0 ? `${(totalRangeHours / activeDays).toFixed(1)}h` : '0h';

  const legendBoxes = levels
    .map(
      (lv) =>
        `<span title="${lv.label}" style="display:inline-block;width:11px;height:11px;border-radius:2.5px;background:${lv.fill};border:1px solid ${lv.stroke};"></span>`
    )
    .join('');

  return `
    <div style="padding:14px 16px 12px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);">
      <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">
        <svg viewBox="0 0 ${width} ${height}" width="100%" style="display:block;min-width:440px;height:auto;" role="img" aria-label="${weeks}-week study consistency heatmap">
          ${monthLabels.join('')}
          ${dayLabels}
          ${rects.join('')}
        </svg>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--border-default);font-size:11.5px;color:var(--text-muted);">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <span><strong class="mono" style="color:var(--text-primary);">${activeDays}</strong> active days</span>
          <span><strong class="mono" style="color:var(--text-primary);">${activeWeeks}/${weeks}</strong> active weeks</span>
          <span><strong class="mono" style="color:var(--text-primary);">${avgSession}</strong> avg/day</span>
          ${bestDayHours > 0 ? `<span>Best <strong class="mono" style="color:var(--success);">${Number(bestDayHours.toFixed(1))}h</strong></span>` : ''}
        </div>
        <div style="display:inline-flex;align-items:center;gap:5px;">
          <span>Less</span>
          ${legendBoxes}
          <span>More</span>
        </div>
      </div>
    </div>
  `;
}
