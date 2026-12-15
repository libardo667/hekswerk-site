import {Children, cloneElement, createContext, isValidElement, useContext} from 'react';
import {translate} from '../data/language';

export const LanguageContext = createContext('en');
export const useLanguage = () => useContext(LanguageContext);
const textProps = new Set([
  'title',
  'lede',
  'eyebrow',
  'body',
  'label',
  'placeholder',
  'alt',
  'aria-label',
  'description',
]);
const collectionProps = new Set(['actions', 'items', 'steps', 'fit', 'nonFit']);
const translateData = (value, locale) => {
  if (typeof value === 'string') return translate(value, locale);
  if (Array.isArray(value)) return value.map((item) => translateData(item, locale));
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        ['to', 'href', 'id', 'value', 'key'].includes(key) ? item : translateData(item, locale),
      ]),
    );
  return value;
};
export function translateTree(children, locale) {
  if (locale !== 'nl') return children;
  return Children.map(children, (node) => {
    if (typeof node === 'string') return translate(node, locale);
    if (!isValidElement(node) || ['script', 'style', 'code', 'pre'].includes(node.type)) return node;
    const props = {};
    for (const [key, value] of Object.entries(node.props)) {
      if (textProps.has(key)) props[key] = translate(value, locale);
      else if (collectionProps.has(key)) props[key] = translateData(value, locale);
      else if (key === 'children' || key === 'aside') props[key] = translateTree(value, locale);
    }
    if (node.type === 'option' && node.props.value === undefined && typeof node.props.children === 'string')
      props.value = node.props.children;
    return cloneElement(node, props);
  });
}
