FROM node:26-slim

RUN mkdir -p /home/Inao_app/config

#app directory
WORKDIR /home/Inao_app

COPY package*.json /home/Inao_app/

RUN npm install --omit=dev

COPY . /home/Inao_app/

VOLUME /home/Inao_app/config

EXPOSE 3000

CMD [ "npm", "start" ]
