/* Search field: submits on Enter, keeps the active filters as hidden inputs. */
export default function SearchField({
  action = "/",
  name = "q",
  defaultValue = "",
  placeholder,
  keep = [],
}: {
  action?: string;
  name?: string;
  defaultValue?: string;
  placeholder: string;
  keep?: { name: string; value: string | undefined }[];
}) {
  return (
    <form className="searchrow" action={action} method="get" role="search">
      {keep
        .filter((field) => field.value)
        .map((field) => (
          <input key={field.name} type="hidden" name={field.name} value={field.value} />
        ))}
      <input
        type="search"
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </form>
  );
}
