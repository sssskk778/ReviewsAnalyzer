import { useState } from 'react';
import { api, httpUrl } from '../api/reviews.js';
import { useAction } from '../hooks/useAction.js';
import { Button, ErrorState, Field, Icon, Modal } from './ui.jsx';

const wildberriesUrl = /^https?:\/\/(www\.)?wildberries\.ru\/catalog\/\d+(\/.*)?$/;

export function ProjectForm({ project, onClose, onSaved, onDelete }) {
  const action = useAction();
  const [errors, setErrors] = useState({});
  const editing = !!project;

  function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]));
    const issues = {};
    if (!editing && !wildberriesUrl.test(body.marketplaceUrl)) issues.marketplaceUrl = 'Укажите ссылку на карточку товара Wildberries.';
    if (body.productName.length < 3) issues.productName = 'Введите название длиной не менее 3 символов.';
    if (body.imageUrl && !httpUrl(body.imageUrl)) issues.imageUrl = 'Введите ссылку с http:// или https://.';
    setErrors(issues);
    action.clear();
    if (Object.keys(issues).length) return;
    body.imageUrl ||= null;
    void action.run(() => editing ? api.updateProject(project.id, body) : api.addProject(body), onSaved);
  }

  const fieldError = name => errors[name] ?? action.error?.fields?.[name];
  return <Modal title={editing ? 'Изменить товар' : 'Добавить товар'}
    description={editing ? 'Обновите название или ссылку на изображение' : 'Укажите ссылку на карточку Wildberries и название товара'}
    onClose={onClose} blocked={action.pending}>
    <form className="modal-form" onSubmit={submit} noValidate>
      <fieldset disabled={action.pending}>
        {!editing && <Field label="Ссылка на товар Wildberries" name="marketplaceUrl" type="url" required maxLength={1000}
          placeholder="https://www.wildberries.ru/catalog/275942265/detail.aspx" error={fieldError('marketplaceUrl')} />}
        <Field label="Название товара" name="productName" required minLength={3} maxLength={255} defaultValue={project?.productName}
          placeholder="Носки короткие, набор 10 пар" error={fieldError('productName')} />
        <Field label="Ссылка на изображение" name="imageUrl" type="url" maxLength={1000} defaultValue={project?.imageUrl ?? ''}
          placeholder="https://example.com/images/1.webp" error={fieldError('imageUrl')} />
        {action.error && <ErrorState error={action.error} inline />}
        <div className="modal-actions">
          {editing && <Button variant="danger" className="modal-delete" onClick={onDelete}><Icon name="trash" />Удалить товар</Button>}
          <Button onClick={onClose}>Отмена</Button>
          <Button type="submit" variant="primary">
            {!editing && <Icon name="plus" />}{action.pending ? 'Сохраняем…' : editing ? 'Сохранить' : 'Добавить'}
          </Button>
        </div>
      </fieldset>
    </form>
  </Modal>;
}

export function DeleteProject({ project, onClose, onDeleted }) {
  const action = useAction();
  return <Modal title="Удалить товар?"
    description={`Товар «${project.productName}» и его анализы будут удалены.`}
    onClose={onClose} blocked={action.pending} compact>
    {action.error && <ErrorState error={action.error} inline />}
    <div className="modal-actions">
      <Button disabled={action.pending} onClick={onClose}>Отмена</Button>
      <Button disabled={action.pending} variant="danger" onClick={() => action.run(() => api.deleteProject(project.id), onDeleted)}>
        <Icon name="trash" />{action.pending ? 'Удаляем…' : 'Удалить товар'}
      </Button>
    </div>
  </Modal>;
}
