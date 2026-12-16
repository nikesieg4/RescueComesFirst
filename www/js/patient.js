// Stilisierte Draufsicht auf den liegenden Patienten.
export function patientSvg(run) {
  const st = run.state;
  const f = run.flags;
  const skin = st.arrest ? '#AEB6C2' : st.skin ?? (run.stateId === 'rosc' ? '#E7C3A8' : '#EBC2A0');
  const lips = st.arrest ? '#5E6F9E' : '#B5656A';
  const exposed = f.has('aed_attached') || run.monitors.has('ecg');
  const shirt = '#3E6AA8';
  const cpr = f.has('cpr_running') && st.arrest;
  return `<svg viewBox="0 0 300 140" class="patient-svg" role="img" aria-label="Patient">
    <rect x="4" y="6" width="292" height="128" rx="14" class="pt-floor"/>
    <!-- Beine -->
    <rect x="166" y="44" width="112" height="22" rx="10" fill="#353B46"/>
    <rect x="166" y="74" width="112" height="22" rx="10" fill="#353B46"/>
    <rect x="274" y="42" width="16" height="26" rx="7" fill="#1E2229"/>
    <rect x="274" y="72" width="16" height="26" rx="7" fill="#1E2229"/>
    <!-- Arme -->
    <rect x="70" y="20" width="102" height="16" rx="8" fill="${exposed ? skin : shirt}"/>
    <rect x="70" y="104" width="102" height="16" rx="8" fill="${exposed ? skin : shirt}"/>
    <circle cx="178" cy="28" r="9" fill="${skin}"/>
    <circle cx="178" cy="112" r="9" fill="${skin}"/>
    <!-- Rumpf -->
    <rect x="62" y="36" width="112" height="68" rx="18" fill="${exposed ? skin : shirt}"/>
    ${exposed ? '' : '<path d="M62 70h112" stroke="#2F568C" stroke-width="2"/>'}
    <!-- Hals und Kopf -->
    <rect x="50" y="60" width="18" height="20" rx="6" fill="${skin}"/>
    <circle cx="36" cy="70" r="24" fill="${skin}"/>
    <path d="M14 62a24 24 0 0 1 22-16 24 24 0 0 1 8 1.5" stroke="#5B4636" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M22 78q4 4 0 8" stroke="${lips}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${run.history.some((h) => h.id === 'x_check' || h.id === 'bodycheck') ? '<path d="M44 54l6 3" stroke="#B4372E" stroke-width="3" stroke-linecap="round"/>' : ''}
    ${f.has('oxygen') ? '<path d="M10 64q-6 6 0 14l10 2q4-9 0-18z" fill="#9FD3F5" opacity=".85" stroke="#4C8DB8" stroke-width="1.5"/>' : ''}
    ${f.has('airway_secured') ? '<rect x="2" y="68" width="18" height="6" rx="2" fill="#E1B84B"/>' : ''}
    ${f.has('aed_attached') ? '<rect x="72" y="40" width="26" height="20" rx="3" fill="#fff" stroke="#C8161F" stroke-width="2"/><rect x="138" y="80" width="26" height="20" rx="3" fill="#fff" stroke="#C8161F" stroke-width="2"/><path d="M85 40L60 8M151 100l30 30" stroke="#C8161F" stroke-width="2" fill="none"/>' : ''}
    ${run.monitors.has('ecg') ? '<circle cx="78" cy="94" r="4" fill="#F4D03F"/><circle cx="160" cy="44" r="4" fill="#E74C3C"/><circle cx="160" cy="96" r="4" fill="#2ECC71"/>' : ''}
    ${run.monitors.has('spo2') ? '<rect x="182" y="104" width="10" height="12" rx="3" fill="#E74C3C"/>' : ''}
    ${f.has('warmth') ? '<rect x="104" y="30" width="180" height="80" rx="12" fill="url(#blanket)" opacity=".85"/>' : ''}
    ${cpr ? '<g class="cpr-hands"><circle cx="112" cy="70" r="11" fill="#E7B48F" stroke="#8C6A52"/><circle cx="112" cy="70" r="6" fill="#D9A27C"/></g>' : ''}
    <defs><linearGradient id="blanket" x1="0" x2="1"><stop offset="0" stop-color="#D4AF37"/><stop offset=".5" stop-color="#F5E08A"/><stop offset="1" stop-color="#C9A227"/></linearGradient></defs>
  </svg>`;
}
