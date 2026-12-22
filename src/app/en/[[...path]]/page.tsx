import { metadataFor, renderPage, staticParams, type PageProps } from '../../render';

export const dynamicParams = false;
export const generateStaticParams = () => staticParams('en');
export const generateMetadata = (props: PageProps) => metadataFor(props, 'en');

export default function Page(props: PageProps) {
  return renderPage(props, 'en');
}
