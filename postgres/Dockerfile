FROM postgres:16-alpine

RUN apk add --no-cache python3 py3-sqlalchemy py3-psycopg2 py3-pip 
RUN apk add --no-cache python3 py3-pip python3-dev gcc musl-dev libffi-dev
RUN pip3 install sqlmodel --break-system-packages
RUN pip install --break-system-packages python-dotenv
COPY script.py /script/script.py
COPY script.sh /script/script.sh
COPY places_raw.json /dataset/places_raw.json
COPY cities_raw.json /dataset/cities_raw.json

CMD ["bash", "/script/script.sh"]
