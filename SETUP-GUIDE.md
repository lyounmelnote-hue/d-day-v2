# v2 설치 가이드

## 1. 새 테이블 만들기

Supabase 프로젝트 → SQL Editor → New query에서 `supabase/schema-v2.sql` 전체를 실행합니다.

생성되는 테이블:

```text
public.dday_widgets_v2
```

기존 `dday_widgets` 테이블은 삭제하지 않아도 됩니다. v2는 새 테이블만 사용합니다.

## 2. Supabase 키 확인

Supabase → Project Settings → API Keys에서 다음 중 하나를 복사합니다.

- 새 Secret key: `sb_secret_...`
- 구형 service_role 키: `eyJ...`

브라우저용 Publishable/anon 키가 아닙니다.

## 3. Vercel 환경변수

Vercel → Settings → Environment Variables:

| 이름 | 값 |
|---|---|
| `SUPABASE_URL` | 프로젝트 URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret 또는 service_role 키 |
| `ADMIN_SECRET` | 직접 만든 긴 관리자 비밀번호 |

환경변수 등록 후 반드시 Redeploy합니다.

## 4. 연결 확인

```text
https://내주소.vercel.app/api/health
```

정상 예:

```json
{
  "ok": true,
  "database": {
    "ok": true,
    "table": "dday_widgets_v2",
    "count": 0
  }
}
```

테이블 생성 전에는 `relation dday_widgets_v2 does not exist` 오류가 표시됩니다.

## 5. 관리자 페이지

```text
https://내주소.vercel.app/admin.html
```

Vercel의 `ADMIN_SECRET` 값을 입력해 로그인합니다. 관리자 비밀번호는 현재 브라우저 탭의 `sessionStorage`에만 임시 저장되며 탭을 닫으면 제거됩니다.

관리자 페이지에서:

- 새 위젯 생성
- 기존 위젯 수정
- 위젯 삭제
- 보기 주소 열기

가 가능합니다.

## 6. Notion 페이지별 사용

시험:

```text
https://내주소.vercel.app/?id=exam-2027
```

여행:

```text
https://내주소.vercel.app/?id=okinawa
```

생일:

```text
https://내주소.vercel.app/?id=mom-birthday
```

각 ID는 별도 데이터 행이므로 서로 섞이지 않습니다.

## 7. Notion 임베드

1. Vercel Production URL이 시크릿 창에서 로그인 없이 열리는지 확인
2. Vercel Settings → Deployment Protection에서 Production 인증 해제
3. Notion에서 `/embed`
4. `?id=...`가 포함된 보기 주소 붙여넣기

관리자 주소는 Notion에 임베드하지 않습니다.

## 8. 기존 v1 데이터 옮기기

기존 데이터를 v2 테이블로 복사하려면 SQL Editor에서 실행합니다.

```sql
insert into public.dday_widgets_v2
  (widget_id, title, target_date, color, dark_mode, created_at, updated_at)
select
  widget_id, title, target_date, color, dark_mode, created_at, updated_at
from public.dday_widgets
on conflict (widget_id) do update set
  title = excluded.title,
  target_date = excluded.target_date,
  color = excluded.color,
  dark_mode = excluded.dark_mode,
  updated_at = now();
```

`edit_token_hash`는 v2에서 사용하지 않습니다.
