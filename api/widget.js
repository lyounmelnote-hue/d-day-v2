'use strict';

const { getSupabase } = require('./_supabase');

const ID_RE = /^[A-Za-z0-9_-]{3,64}$/;

function mapRow(row) {
  return {
    widgetId: row.widget_id,
    title: row.title,
    targetDate: row.target_date,
    color: row.color,
    darkMode: Boolean(row.dark_mode),
    updatedAt: row.updated_at
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') return res.status(405).json({ error: 'GET 요청만 지원합니다.' });

  const id = String(req.query?.id || '').trim();
  if (!ID_RE.test(id)) {
    return res.status(400).json({ error: '위젯 ID는 영문, 숫자, -, _ 조합 3~64자여야 합니다.', code: 'INVALID_ID' });
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('dday_widgets_v2')
      .select('widget_id,title,target_date,color,dark_mode,updated_at')
      .eq('widget_id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: '저장된 D-Day가 없습니다.', code: 'NOT_FOUND' });
    return res.status(200).json({ widget: mapRow(data), version: '2.0.0' });
  } catch (error) {
    console.error('widget read failed', error);
    return res.status(502).json({
      error: '데이터베이스 조회에 실패했습니다.',
      code: error.code || 'DB_READ_FAILED',
      detail: error.message
    });
  }
};
