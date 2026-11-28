import { useSite } from "../../lib/siteApi";

type Props = { logoClassName: string; nameClassName: string };

/** The site's logo and name. The built-in ones are only used when the API can't be reached. */
export default function SiteBrand({ logoClassName, nameClassName }: Props) {
  const { data, isLoading } = useSite();
  if (isLoading) return <span aria-hidden className={`inline-block aspect-square ${logoClassName}`} />;
  const name = data?.name || "MedBook";
  return (
    <>
      <img src={data?.menu_logo || "/Images/logo.svg"} alt="" className={logoClassName} />
      <span className={nameClassName}>{name}</span>
    </>
  );
}
