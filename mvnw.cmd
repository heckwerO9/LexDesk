@echo off
setlocal
cd /d "%~dp0"
set "MAVEN_HOME=%~dp0maven\apache-maven-3.8.6"
if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
    echo ERROR: Local Maven not found at "%MAVEN_HOME%" 1>&2
    exit /b 1
)
set "PATH=%MAVEN_HOME%\bin;%PATH%"
call mvn %*
set "MVNW_EXIT=%ERRORLEVEL%"
endlocal & exit /b %MVNW_EXIT%
