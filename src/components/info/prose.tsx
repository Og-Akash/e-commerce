/** Headed paragraphs for the information pages. */
export function Prose({
  sections,
}: {
  sections: { title: string; text: string }[];
}) {
  return (
    <div className="grid max-w-[62ch] gap-10">
      {sections.map((section) => (
        <section key={section.title} className="grid gap-3">
          <h2 className="text-h3">{section.title}</h2>
          <p>{section.text}</p>
        </section>
      ))}
    </div>
  );
}
