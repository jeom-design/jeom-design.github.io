(() => {
  const button = document.getElementById('aiHomeCopy');
  const label = () => {
    button.title = I18N.t('웹용 Quick Start 프롬프트 복사', 'Copy a Quick Start prompt for Web');
    button.setAttribute('aria-label', 'Copy for AI · ' + button.title);
  };
  label();
  I18N.onLangChange(label);
  button.addEventListener('click', () => JeomAI.copy(JeomAI.prompt({lang: I18N.getLang()}), button));
})();
