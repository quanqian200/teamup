FROM tomcat:9.0-jdk17-temurin
COPY target/teamup.war /usr/local/tomcat/webapps/teamup.war
EXPOSE 8080
