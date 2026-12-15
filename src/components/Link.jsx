import {localizedHref} from '../data/language';
import {useLanguage} from './Language';

export default function Link({to, children, rel, ...props}) {
  const locale = useLanguage();
  const external = /^https?:\/\//.test(to);
  const linkRel = external ? [rel, 'noreferrer'].filter(Boolean).join(' ') : rel;
  return (
    <a href={localizedHref(to, locale)} rel={linkRel} {...props}>
      {children}
    </a>
  );
}
