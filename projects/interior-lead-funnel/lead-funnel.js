(() => {
  const scorecard = [
    { source: 'Referral', response: 100.0, consultation: 72.9, won: 41.7 },
    { source: 'Design Event', response: 83.3, consultation: 72.9, won: 31.3 },
    { source: 'Website', response: 43.8, consultation: 62.5, won: 20.8 },
    { source: 'Paid Social', response: 12.5, consultation: 52.1, won: 10.4 },
  ];
  const metrics = {
    response: { label: 'Within-four-hour response SLA', summary: 'Within-four-hour response SLA by source, as a share of all leads in the source.' },
    consultation: { label: 'Consultation rate', summary: 'Consultation rate by source, using all leads in the source as the denominator.' },
    won: { label: 'Won rate', summary: 'Won rate by source, using all leads in the source as the denominator.' },
  };

  const chart = document.getElementById('sourceChart');
  const summary = document.getElementById('funnelMetricSummary');
  const buttons = Array.from(document.querySelectorAll('[data-funnel-metric]'));

  function render(metricKey) {
    if (!chart || !metrics[metricKey]) return;
    const metric = metrics[metricKey];
    const values=scorecard.map(r=>r[metricKey])
    chart.innerHTML=responsiveBars(scorecard.map(r=>({label:r.source,value:r[metricKey],tone:r[metricKey]===Math.max(...values)?'green':r[metricKey]===Math.min(...values)?'coral':''})),{max:100,aria:metric.label,valueLabel:v=>v.toFixed(1)+'%',xFormat:v=>v+'%'})
    if (summary) summary.textContent = metric.summary;
    buttons.forEach((button) => {
      const active = button.dataset.funnelMetric === metricKey;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  buttons.forEach((button) => button.addEventListener('click', () => render(button.dataset.funnelMetric)));
  render('response');
})();
