@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "ROOKIE_JAVA=java"
if exist "%PUBLIC%\wpilib\2027\jdk\bin\java.exe" set "ROOKIE_JAVA=%PUBLIC%\wpilib\2027\jdk\bin\java.exe"
if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" set "ROOKIE_JAVA=%JAVA_HOME%\bin\java.exe"
"%ROOKIE_JAVA%" -jar RookiePit.jar
if errorlevel 1 (
    echo Check that a Java 25 JDK is installed and JAVA_HOME points to it.
    pause
    exit /b 1
)
