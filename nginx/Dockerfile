FROM nginx:alpine

# RUN rm /etc/nginx/conf.d/default.conf
RUN apk add --no-cache openssl

RUN mkdir -p /etc/nginx/ssl

RUN openssl req -x509 -nodes -days 825 \
    -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/server.key \
    -out /etc/nginx/ssl/server.crt \
    -subj "/C=MA/ST=Khouribga/L=Khouribga/O=Waypoint/CN=app.localhost" \
    -addext "subjectAltName=DNS:app.localhost,DNS:api.localhost,DNS:uploads.localhost,DNS:localhost"

#we can just copy
COPY config.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]