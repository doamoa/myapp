@echo off
chcp 65001 > nul
setlocal

cd /d "%~dp0"
echo ============================================
echo   창고관리 시스템 실행기
echo ============================================
echo.

set SCRIPT=%~1
if "%SCRIPT%"=="" set SCRIPT=start

:: node 설치 확인
where node >nul 2>&1
if errorlevel 1 (
  echo [오류] Node.js가 설치되어 있지 않습니다.
  echo   https://nodejs.org 에서 설치 후 다시 실행하세요.
  pause
  exit /b 1
)

:: node_modules 없으면 설치
if not exist node_modules (
  echo [INFO] 의존성 설치 중... (최초 1회)
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo [오류] npm install 실패. 위 오류 메시지를 확인하세요.
    pause
    exit /b 1
  )
  echo.
)

:: electron 존재 확인
if not exist "node_modules\.bin\electron.cmd" (
  echo [오류] electron 모듈을 찾을 수 없습니다.
  echo   node_modules 폴더를 삭제 후 다시 실행하세요.
  pause
  exit /b 1
)

echo [INFO] 실행 중: npm run %SCRIPT%
echo.
call npm run %SCRIPT%
if errorlevel 1 (
  echo.
  echo [오류] 실행 실패. 위 오류 메시지를 확인하세요.
  pause
  exit /b 1
)

endlocal
