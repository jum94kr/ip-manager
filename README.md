# IP Manager

Next.js 14 App Router, Prisma, PostgreSQL 기반의 사내 IP 대역 관리 및 설정 템플릿 자동 생성 서비스입니다.

## 주요 기능

- 세션 기반 로그인/로그아웃
- 관리자 / 일반 사용자 권한 분리
- 사용자별 CIDR 등록 및 IP 자동 생성
- IP 상태 관리 (`AVAILABLE`, `RESERVED`, `USED`)
- 가장 낮은 미사용 IP 자동 할당
- 범용 텍스트 설정 템플릿 생성
- 생성 결과 복사 / TXT 다운로드 / 이력 저장
- CSV 내보내기
- CIDR 사용률 시각화

## 기술 스택

- Next.js 14 + TypeScript + App Router
- Tailwind CSS + shadcn/ui 스타일 컴포넌트
- Prisma ORM
- PostgreSQL (Neon / Vercel Postgres 권장)
- bcrypt
- Zod
- React Hook Form
- Vercel 배포 가능

## 기본 계정

- 관리자: `admin / Admin1234!`
- 사용자: `user1 / User1234!`

## 환경변수

`.env` 파일을 만들고 아래 값을 설정합니다.

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ip_manager?schema=public"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/ip_manager?schema=public"
SESSION_SECRET="change-this-to-a-long-random-string"
```

`DATABASE_URL` 과 `DIRECT_URL` 은 Neon 또는 Vercel Postgres 연결 문자열을 사용하면 됩니다.

## 로컬 실행 방법

1. 의존성 설치

```bash
npm install
```

2. Prisma Client 생성

```bash
npm run prisma:generate
```

3. 개발용 마이그레이션 실행

```bash
npm run prisma:migrate:dev -- --name init
```

4. 시드 데이터 입력

```bash
npm run db:seed
```

5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 에 접속합니다.

## 운영 배포용 마이그레이션

배포 환경에서는 아래 명령을 사용합니다.

```bash
npm run prisma:migrate
```

## 데이터 모델 요약

- `User`: 로그인 계정, 역할
- `Session`: 세션 토큰 저장
- `CidrRange`: 사용자별 CIDR 대역
- `IpAddress`: 실제 IP 풀 및 상태
- `Template`: 범용 텍스트 템플릿
- `History`: 템플릿 생성 이력과 입력 변수

## CIDR / IP 처리 규칙

- IPv4만 지원
- `numericAddress` 기준 오름차순 정렬
- 기본은 usable IP만 생성
- 옵션으로 network/broadcast 포함 가능
- 자동 할당은 가장 낮은 `AVAILABLE` IP를 우선 사용
- 동시 요청은 Serializable 트랜잭션 + 재시도로 중복 할당 방지

## Vercel 배포 방법

1. Git 저장소에 프로젝트 푸시
2. Vercel에서 저장소 Import
3. 환경변수 설정
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `SESSION_SECRET`
4. Build Command: 기본값 사용 (`next build`)
5. 배포 후 DB 마이그레이션 실행
   - `npx prisma migrate deploy`
6. 필요하면 시드 실행
   - `npx prisma db seed`

## Vercel 권장 DB

- Neon
- Vercel Postgres

둘 중 어느 것을 사용해도 PostgreSQL 연결 문자열만 맞으면 그대로 동작합니다.

## 페이지 구성

- `/login`
- `/dashboard`
- `/dashboard/ip`
- `/dashboard/templates`
- `/dashboard/generate`
- `/dashboard/history`
- `/admin`
- `/admin/users`
- `/admin/ip-ranges`
- `/admin/templates`

## 템플릿 변수

- `{{IP_ADDRESS}}`
- `{{CIDR}}`
- `{{SUBNET_MASK}}`
- `{{GATEWAY}}`
- `{{HOSTNAME}}`
- `{{USER_NAME}}`
- `{{DATE}}`

## 참고

- Prisma schema: `prisma/schema.prisma`
- Seed: `prisma/seed.ts`
- 인증 로직: `lib/auth.ts`
- CIDR/IP 로직: `lib/ip.ts`
- 자동 할당/설정 생성: `lib/ip-management.ts`
