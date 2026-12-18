<#import "template.ftl" as layout>

<@layout.registrationLayout displayMessage=false displayInfo=false; section>
  <#if section = "header">
    Вход в аккаунт
  <#elseif section = "form">

    <div class="ra-shell">
      <section class="ra-brand">
        <a class="ra-logo" href="${url.loginUrl}">
          <span class="ra-logo-mark"><i></i><i></i><i></i></span>
          <span>AI REVIEWS ANALYZER</span>
        </a>

        <div class="ra-brand-copy">
          <div class="ra-eyebrow">АНАЛИЗ ОТЗЫВОВ С МАРКЕТПЛЕЙСОВ</div>
          <h1>
            Помогаем бизнесу расти <br class="ra-brand-break">
            и лучше понимать <br class="ra-brand-break">
            своих клиентов
          </h1>
          <p>
            Приложение анализирует отзывы с Wildberries и Ozon,
            выявляет достоинства и недостатки товаров и генерирует
            рекомендации по улучшению продукции
          </p>
        </div>

        <div class="ra-brand-bottom">
          Меньше догадок. Больше данных.
        </div>
      </section>

      <section class="ra-panel-wrap">
        <div class="ra-panel ra-panel-login">

          <div class="ra-panel-heading">
            <h2>С возвращением</h2>
            <p>Войдите в аккаунт, чтобы продолжить работу</p>
          </div>

          <#if message?has_content && !messagesPerField.existsError('username','password')
              && (message.type != 'warning' || !isAppInitiatedAction??)>
            <div class="ra-alert ra-alert-${message.type}">
              ${kcSanitize(message.summary)?no_esc}
            </div>
          </#if>

          <form id="kc-form-login"
                class="ra-form"
                action="${url.loginAction}"
                method="post">

            <div class="ra-field">
              <label for="username">
                <#if !realm.loginWithEmailAllowed>
                  ЛОГИН
                <#elseif !realm.registrationEmailAsUsername>
                  ЭЛЕКТРОННАЯ ПОЧТА ИЛИ ЛОГИН
                <#else>
                  ЭЛЕКТРОННАЯ ПОЧТА
                </#if>
              </label>

              <input
                tabindex="1"
                id="username"
                name="username"
                type="text"
                value="${(login.username!'')}"
                autocomplete="username"
                placeholder="example@mail.com"
                aria-invalid="<#if messagesPerField.existsError('username','password')>true</#if>"
              />

              <#if messagesPerField.existsError('username')>
                <span class="ra-error">
                  ${kcSanitize(messagesPerField.get('username'))?no_esc}
                </span>
              </#if>
            </div>

            <div class="ra-field">
              <div class="ra-label-row">
                <label for="password">ПАРОЛЬ</label>

                <#if realm.resetPasswordAllowed>
                  <a class="ra-link" href="${url.loginResetCredentialsUrl}">
                    Забыли пароль?
                  </a>
                </#if>
              </div>

              <input
                tabindex="2"
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                placeholder="Введите пароль"
                aria-invalid="<#if messagesPerField.existsError('username','password')>true</#if>"
              />

              <#if messagesPerField.existsError('password')>
                <span class="ra-error">
                  ${kcSanitize(messagesPerField.get('password'))?no_esc}
                </span>
              </#if>
            </div>

            <#if realm.rememberMe && !(usernameEditDisabled??)>
              <label class="ra-check">
                <input
                  tabindex="3"
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  <#if login.rememberMe??>checked</#if>
                />
                <span>Запомнить меня</span>
              </label>
            </#if>

            <input
              type="hidden"
              name="credentialId"
              <#if auth.selectedCredential?has_content>
                value="${auth.selectedCredential}"
              </#if>
            />

            <button
              tabindex="4"
              class="ra-primary"
              name="login"
              id="kc-login"
              type="submit"
            >
              Войти
            </button>
          </form>

          <#if social?? && social.providers?has_content>
            <#list social.providers as p>
              <#if p.alias == "google">
                <div class="ra-divider" aria-hidden="true">или</div>
                <a class="ra-google" href="${p.loginUrl}">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1Z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/>
                    <path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.11V7.05H2.15A11 11 0 0 0 1 12c0 1.78.43 3.46 1.15 4.95l3.69-2.84Z"/>
                    <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.1 14.97 1 12 1a11 11 0 0 0-9.85 6.05l3.69 2.84C6.71 7.29 9.14 5.36 12 5.36Z"/>
                  </svg>
                  Продолжить с Google
                </a>
              </#if>
            </#list>
          </#if>

          <#if realm.registrationAllowed && !(registrationDisabled??)>
            <div class="ra-switch">
              Еще нет аккаунта?
              <a class="ra-link" href="${url.registrationUrl}">
                Зарегистрироваться
              </a>
            </div>
          </#if>

        </div>
      </section>
    </div>

  </#if>
</@layout.registrationLayout>