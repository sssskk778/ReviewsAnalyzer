<#ftl output_format="HTML">
<#import "recovery-layout.ftl" as recovery>

<#if !realm.loginWithEmailAllowed || realm.duplicateEmailsAllowed>
  <#assign label = "ЛОГИН"
           placeholder = "Введите логин"
           identity = "логин аккаунта">
<#elseif realm.registrationEmailAsUsername>
  <#assign label = "ЭЛЕКТРОННАЯ ПОЧТА"
           placeholder = "example@mail.com"
           identity = "почту, привязанную к аккаунту">
<#else>
  <#assign label = "ЭЛЕКТРОННАЯ ПОЧТА ИЛИ ЛОГИН"
           placeholder = "example@mail.com"
           identity = "почту или логин аккаунта">
</#if>

<#assign hasError = messagesPerField.existsError("username")>

<@recovery.page title="Восстановление пароля"
    description="Укажите ${identity}. Мы отправим ссылку для сброса пароля."
    variant="reset" loginUrl=url.loginUrl>

  <@recovery.notice show=!hasError/>

  <form id="kc-reset-password-form" class="ra-form" action="${url.loginAction}" method="post">
    <div class="ra-field">
      <label for="username">${label}</label>
      <input id="username" name="username" type="text" autocomplete="username"
             value="${(auth.attemptedUsername)!''}" placeholder="${placeholder}"
             aria-invalid="${hasError?c}"
             <#if hasError>aria-describedby="input-error-username"</#if>
             required>
      <@recovery.error field="username" id="input-error-username"/>
    </div>

    <button class="ra-primary" type="submit">Отправить ссылку</button>
  </form>

  <a class="ra-link ra-recovery-back" href="${url.loginUrl}">
    <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
      <path d="M13.459 8.5H3.542m4.25-4.25L3.542 8.5l4.25 4.25"
            fill="none" stroke="currentColor" stroke-width="1.098"
            stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    Вернуться ко входу
  </a>
</@recovery.page>