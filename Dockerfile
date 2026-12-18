FROM nginx:1.27-alpine
# Nginx image start hote waqt template mein ${BACKEND_URL} khud bhar deti hai
ENV BACKEND_URL=http://backend:5000
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY index.html style.css app.js /usr/share/nginx/html/
EXPOSE 80
