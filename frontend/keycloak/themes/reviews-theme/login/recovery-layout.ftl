<#ftl output_format="HTML">
<#import "template.ftl" as layout>

<#macro page title description variant loginUrl>
  <@layout.registrationLayout displayMessage=false displayInfo=false; section>
    <#if section == "header">
      ${title}
    <#elseif section == "form">
      <link rel="stylesheet" href="${url.resourcesPath}/css/recovery.css">

      <div class="ra-shell ra-shell-recovery">
        <section class="ra-brand">
          <a class="ra-logo" href="${loginUrl}">
            <span class="ra-logo-mark" aria-hidden="true"><i></i><i></i><i></i></span>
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

          <div class="ra-brand-bottom">Меньше догадок. Больше данных.</div>
        </section>

        <section class="ra-panel-wrap" aria-labelledby="ra-recovery-title">
          <div class="ra-panel ra-recovery-${variant}">
            <div class="ra-panel-heading">
              <h2 id="ra-recovery-title">${title}</h2>
              <p>${description}</p>
            </div>

            <#nested>
          </div>
        </section>
      </div>
    </#if>
  </@layout.registrationLayout>
</#macro>

<#macro notice show=true>
  <#if show && message?has_content>
    <p class="ra-alert ra-alert-${message.type}" role="alert">
      ${kcSanitize(message.summary)?no_esc}
    </p>
  </#if>
</#macro>

<#macro error field id>
  <#if messagesPerField.existsError(field)>
    <span id="${id}" class="ra-error" aria-live="polite">
      ${kcSanitize(messagesPerField.get(field))?no_esc}
    </span>
  </#if>
</#macro>