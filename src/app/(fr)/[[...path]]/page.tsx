import { metadataFor, renderPage, staticParams, type PageProps } from '../../render';

export const dynamicParams = false;
export const generateStaticParams = () => staticParams('fr');
export const generateMetadata = (props: PageProps) => metadataFor(props, 'fr');

export default function Page(props: PageProps) {
  return renderPage(props, 'fr');
}
