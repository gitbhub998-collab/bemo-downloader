!include "LogicLib.nsh"

; Pre-install cleanup: stop a running copy and remove leftovers from earlier builds
; of this app (older identifiers used by the upstream project this is based on).
!macro NSIS_HOOK_PREINSTALL
  DetailPrint "Stopping running instances of Bemo Downloader..."
  nsExec::Exec 'taskkill /F /IM "Bemo Downloader.exe"'
  Sleep 1000

  DetailPrint "Cleaning leftover files from earlier versions..."
  RMDir /r "$LOCALAPPDATA\OmniGet"
  RMDir /r "$LOCALAPPDATA\Programs\OmniGet"
  RMDir /r "$LOCALAPPDATA\LibreGet"
  RMDir /r "$LOCALAPPDATA\Programs\LibreGet"
  RMDir /r "$PROGRAMFILES\OmniGet"
  RMDir /r "$PROGRAMFILES64\OmniGet"
  RMDir /r "$PROGRAMFILES\LibreGet"
  RMDir /r "$PROGRAMFILES64\LibreGet"

  SetShellVarContext current
  Delete "$DESKTOP\OmniGet.lnk"
  Delete "$DESKTOP\LibreGet.lnk"
  Delete "$SMPROGRAMS\OmniGet.lnk"
  Delete "$SMPROGRAMS\LibreGet.lnk"
  RMDir /r "$SMPROGRAMS\OmniGet"
  RMDir /r "$SMPROGRAMS\LibreGet"
  SetShellVarContext all
  Delete "$DESKTOP\OmniGet.lnk"
  Delete "$DESKTOP\LibreGet.lnk"
  Delete "$SMPROGRAMS\OmniGet.lnk"
  Delete "$SMPROGRAMS\LibreGet.lnk"
  RMDir /r "$SMPROGRAMS\OmniGet"
  RMDir /r "$SMPROGRAMS\LibreGet"
  SetShellVarContext current

  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OmniGet"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\OmniGet"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.bemo.downloader.legacy"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.bemo.downloader.legacy"
!macroend
