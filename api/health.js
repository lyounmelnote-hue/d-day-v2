'use strict';

const { getSupabase, envStatus } = require('./_supabase');

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'GET 요청만 지원합니다.' });

  const environment = envStatus();
  if (!environment.SUPABASE_URL || !environment.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(500).json({ ok: false, version: '2.0.0', environment, database: { ok: false, error: 'Supabase 환경변수 누락' } });
  }

  try {
    const supabase = getSupabase();
    const { data, error, count } = await supabase
      .from('dday_widgets_v2')
      .select('widget_id', { count: 'exact' })
      .limit(5);
    if (error) throw error;
    return res.status(200).json({
      ok: true,
      version: '2.0.0',
      environment,
      database: {
        ok: true,
        table: 'dday_widgets_v2',
        count: count ?? null,
        sampleWidgetIds: (data || []).map(row => row.widget_id)
      }
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      version: '2.0.0',
      environment,
      database: { ok: false, table: 'dday_widgets_v2', error: error.message, code: error.code || null }
    });
  }
};
