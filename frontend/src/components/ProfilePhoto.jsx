import { useEffect, useId, useRef, useState } from 'react';
import { ProfileAvatar } from './ProfileAvatar.jsx';
import { Button, ErrorState, Icon, Modal } from './ui.jsx';

const avatarTypes = ['image/jpeg', 'image/png'];
const avatarMaxSize = 5 * 1024 * 1024;

function PhotoDialog({ pending, error, onClear, onSave, onClose }) {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [issue, setIssue] = useState('');
  const [dragging, setDragging] = useState(false);
  const previewUrl = file === preview?.file ? preview.url : '';

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function select(candidate) {
    if (pending || !candidate) return;
    onClear();
    let validation = '';
    if (!candidate.size) validation = 'Выбранный файл пуст.';
    else if (candidate.type && !avatarTypes.includes(candidate.type)) validation = 'Выберите изображение JPEG или PNG.';
    else if (candidate.size > avatarMaxSize) validation = 'Размер фотографии должен быть не больше 5 МБ.';
    setIssue(validation);
    setFile(validation ? null : candidate);
  }

  const choose = () => input.current.click();
  return <Modal title="Фото профиля" onClose={onClose} blocked={pending} className="profile-photo-dialog">
    <input ref={input} type="file" accept={avatarTypes.join(',')} hidden disabled={pending}
      onChange={event => {
        select(event.target.files[0]);
        event.target.value = '';
      }} />
    <button type="button" className={`profile-photo-file${file ? ' profile-photo-file--preview' : ''}`}
      aria-label={file ? 'Выбрать другое фото' : 'Выбрать изображение'} disabled={pending} onClick={choose}
      data-dragging={dragging || undefined}
      onDragOver={event => {
        event.preventDefault();
        event.dataTransfer.dropEffect = pending ? 'none' : 'copy';
        if (!pending) setDragging(true);
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={event => {
        event.preventDefault();
        setDragging(false);
        select(event.dataTransfer.files[0]);
      }}>
      {file ? <>
        <span className="profile-photo-preview">
          {previewUrl && <img src={previewUrl} alt="" onError={() => setIssue('Не удалось открыть выбранное изображение.')} />}
        </span>
        <span className="profile-photo-file-details" title={file.name}>
          <strong>{file.name}</strong>
          <small>{issue ? 'Ошибка изображения' : 'Готово к загрузке'}</small>
        </span>
      </> : <>
        <span className="icon-tile"><Icon name="plus" size={20} /></span>
        <strong>Перетащите фото сюда</strong>
        <small>JPEG или PNG, до 5 МБ</small>
      </>}
    </button>
    {issue && <p className="field-error" role="alert">{issue}</p>}
    {error && <ErrorState error={error} inline />}
    <div className="profile-photo-dialog-actions">
      <Button disabled={pending} onClick={onClose}>Отмена</Button>
      {file
        ? <Button variant="primary" busy={pending} disabled={!!issue || !previewUrl} onClick={() => onSave(file)}>
          Сохранить фото
        </Button>
        : <Button variant="primary" onClick={choose}>Выбрать файл</Button>}
    </div>
  </Modal>;
}

export function ProfilePhoto({ user, avatar, pending, operation, error, onClear, onUpload, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const menuId = useId();
  const hasPhoto = !!user.avatarUrl;

  useEffect(() => {
    if (!menuOpen) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [menuOpen]);

  function openDialog() {
    onClear();
    setMenuOpen(false);
    setEditing(true);
  }

  function closeDialog() {
    onClear();
    setEditing(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }

  return <div className="profile-photo">
    <div ref={root} className="profile-avatar-controls"
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') setMenuOpen(false);
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) {
          event.stopPropagation();
          setMenuOpen(false);
          trigger.current?.focus();
        }
      }}>
      <ProfileAvatar user={user} avatar={avatar} large />
      <button ref={trigger} type="button" className="profile-photo-toggle"
        aria-label="Действия с фото" aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined}
        disabled={pending} onPointerEnter={event => {
          if (event.pointerType === 'mouse' && !pending) setMenuOpen(true);
        }}
        onClick={event => setMenuOpen(open => event.nativeEvent.pointerType === 'mouse' || !open)}>
        <i /><i /><i />
      </button>
      {menuOpen && <div className="profile-photo-menu" id={menuId} role="group" aria-label="Управление фото">
        <button type="button" disabled={pending} onClick={openDialog}>
          <Icon name={hasPhoto ? 'edit' : 'plus'} size={16} />{hasPhoto ? 'Изменить фото' : 'Добавить фото'}
        </button>
        {hasPhoto && <button type="button" className="profile-photo-delete" disabled={pending}
          onClick={() => {
            setMenuOpen(false);
            onDelete();
          }}>
          <Icon name="trash" size={16} />Удалить фото
        </button>}
      </div>}
    </div>
    {editing && <PhotoDialog pending={pending && operation === 'upload'} onClear={onClear}
      error={operation === 'upload' ? error : null} onClose={closeDialog}
      onSave={file => onUpload(file, closeDialog)} />}
  </div>;
}
