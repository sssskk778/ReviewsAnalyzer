<#ftl output_format="HTML">
<#import "recovery-layout.ftl" as recovery>

<#macro passwordField id field label placeholder>
  <#local hasError = messagesPerField.existsError(field)>

  <div class="ra-field">
    <label for="${id}">${label}</label>
    <div class="ra-recovery-password">
      <input id="${id}" name="${id}" type="password" autocomplete="new-password"
             placeholder="${placeholder}" aria-invalid="${hasError?c}"
             <#if hasError>aria-describedby="input-error-${id}"</#if>
             required>
      <button class="ra-recovery-toggle" type="button"
              aria-controls="${id}" aria-label="Показать пароль"
              data-password-toggle
              data-icon-show="ra-recovery-eye"
              data-icon-hide="ra-recovery-eye is-visible"
              data-label-show="Показать пароль"
              data-label-hide="Скрыть пароль">
        <span class="ra-recovery-eye" aria-hidden="true"></span>
      </button>
    </div>
    <@recovery.error field=field id="input-error-${id}"/>
  </div>
</#macro>

<#assign fieldError = messagesPerField.existsError("password", "password-confirm")>
<#assign standardWarning = message?has_content && message.type == "warning"
    && (message.summary == msg("resetPasswordMessage")
        || message.summary == msg("updatePasswordMessage"))>

<@recovery.page title="Новый пароль"
    description="Введите и подтвердите новый пароль для аккаунта."
    variant="update" loginUrl=url.loginUrl>

  <@recovery.notice show=(!fieldError && !standardWarning)/>

  <form id="kc-passwd-update-form" class="ra-form" action="${url.loginAction}" method="post">
    <@passwordField id="password-new" field="password"
        label="НОВЫЙ ПАРОЛЬ" placeholder="Введите новый пароль"/>

    <@passwordField id="password-confirm" field="password-confirm"
        label="ПОДТВЕРЖДЕНИЕ ПАРОЛЯ" placeholder="Повторите пароль"/>

    <label class="ra-check ra-recovery-sessions" for="logout-sessions">
      <input id="logout-sessions" name="logout-sessions" type="checkbox" value="on">
      <span>Выйти на других устройствах</span>
    </label>

    <button class="ra-primary" type="submit" name="login">Сохранить пароль</button>

    <#if isAppInitiatedAction??>
      <button class="ra-recovery-back ra-link" type="submit"
              name="cancel-aia" value="true" formnovalidate>Отмена</button>
    </#if>
  </form>

  <script type="module" src="${url.resourcesPath}/js/passwordVisibility.js"></script>
</@recovery.page>