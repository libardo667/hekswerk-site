import {LanguageContext, translateTree} from './Language';

export default function PageContent({children, locale = 'en'}) {
  return <LanguageContext.Provider value={locale}>{translateTree(children, locale)}</LanguageContext.Provider>;
}
