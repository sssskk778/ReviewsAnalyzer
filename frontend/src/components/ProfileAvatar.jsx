import { useEffect, useState } from 'react';
import { api } from '../api/reviews.js';

export function useProfileAvatar(avatarKey) {
  const [avatar, setAvatar] = useState(null);

  useEffect(() => {
    if (!avatarKey) return;
    const controller = new AbortController();
    let url;

    api.avatar(controller.signal).then(blob => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      setAvatar({ key: avatarKey, url });
    }).catch(error => {
      if (!controller.signal.aborted) {
        setAvatar({ key: avatarKey, error: error.status === 404 ? null : error });
      }
    });

    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [avatarKey]);

  return avatar?.key === avatarKey ? avatar : null;
}

export function ProfileAvatar({ user, avatar, large = false }) {
  const names = (user?.name?.trim() || user?.email || '?').split(/\s+/u, large ? 2 : 1);
  const initials = names.map(name => Array.from(name)[0]).join('').toLocaleUpperCase('ru');
  return <span className={large ? 'avatar avatar--large' : 'avatar'} aria-hidden="true">
    {avatar?.url ? <img src={avatar.url} alt="" /> : initials}
  </span>;
}
