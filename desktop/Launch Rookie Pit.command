#!/bin/sh
cd "$(dirname "$0")" || exit 1

if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/java" ]; then
    exec "$JAVA_HOME/bin/java" -jar RookiePit.jar
fi
if java25=$(/usr/libexec/java_home -F -v 25 2>/dev/null); then
    exec "$java25/bin/java" -jar RookiePit.jar
fi
if [ -x "$HOME/wpilib/2027/jdk/bin/java" ]; then
    exec "$HOME/wpilib/2027/jdk/bin/java" -jar RookiePit.jar
fi
echo 'Java 25 JDK required. Install it or set JAVA_HOME to your Java 25 JDK.'
exit 1
