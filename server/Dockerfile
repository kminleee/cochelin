# 개발용 이미지 — Node/pnpm를 컨테이너가 들고 있음 (호스트엔 아무것도 설치 불필요)
FROM node:22-alpine

WORKDIR /app

# 컨테이너 안에서 pnpm 활성화 (여기선 권한 문제 없음)
RUN corepack enable && corepack prepare pnpm@11.10.0 --activate

# 의존성 설치 (레이어 캐시 활용)
# strictDepBuilds=false : pnpm11에서 무시된 네이티브 빌드(unrs-resolver 등)를
#   에러가 아닌 경고로 처리해 설치가 정상 통과하도록 함
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --config.strictDepBuilds=false

# 소스 복사 (실행 시 compose 볼륨이 이 위를 덮어씀 — hot reload용)
COPY . .

EXPOSE 3000

# nest CLI를 직접 실행 → 런타임에 pnpm의 의존성 재검사/재설치 단계를 거치지 않음
# (컨테이너엔 TTY가 없어 pnpm의 대화형 확인에서 멈추는 문제를 원천 차단)
CMD ["node_modules/.bin/nest", "start", "--watch"]