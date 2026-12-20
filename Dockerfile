FROM eclipse-temurin:17-jre-alpine

RUN apk add --no-cache nodejs npm

WORKDIR /app

COPY server.js OpenRocket.jar ./

ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.js"]