# Paper D-Day Widget v2 — Supabase SDK

공식 `@supabase/supabase-js` SDK와 Vercel Functions를 사용하는 D-Day 동기화 위젯입니다.

## v2 핵심 변경

- REST URL 직접 조립 제거
- `supabase-js`의 `.select()`, `.upsert()`, `.delete()` 사용
- 보기 위젯과 관리자 페이지 분리
- URL에 편집키를 노출하지 않음
- PC·휴대전화·다른 브라우저에서 동일한 데이터 표시
- 각 Notion 페이지는 서로 다른 `id`로 독립 저장

## 주소

관리자:

```text
https://내주소.vercel.app/admin.html
```

Notion 임베드:

```text
https://내주소.vercel.app/?id=exam-2027
```

## 환경변수

```env
SUPABASE_URL=https://프로젝트.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_... 또는 service_role JWT
ADMIN_SECRET=16자 이상의 관리자 비밀번호
```

Secret/service_role 키는 브라우저 코드나 GitHub에 입력하지 말고 Vercel 환경변수에만 등록합니다.

## 설치 순서

1. Supabase SQL Editor에서 `supabase/schema-v2.sql` 실행
2. GitHub에 파일 전체 업로드
3. Vercel에서 저장소 Import
4. 환경변수 3개 등록
5. Production Deploy
6. `/api/health` 확인
7. `/admin.html`에서 로그인 후 D-Day 생성
8. `/?id=위젯ID` 주소를 Notion에 임베드

자세한 내용은 `SETUP-GUIDE.md`를 확인하십시오.
