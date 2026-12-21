interface TextParagraphsProps {
  // Texte dont les paragraphes sont séparés par des sauts de ligne (« \n\n »
  // dans les traductions reprises d'en_develop).
  readonly text: string;
}

// Un <p> par paragraphe ; le parent règle l'espacement (space-y-*).
export default function TextParagraphs({ text }: TextParagraphsProps) {
  const paragraphs = text.split("\n").filter((line) => line.trim() !== "");

  return (
    <>
      {paragraphs.map((paragraph, index) => (
        // Liste figée, jamais réordonnée, et deux paragraphes peuvent être
        // identiques : la position est la seule clé stable.
        // eslint-disable-next-line @eslint-react/no-array-index-key
        <p key={index}>{paragraph}</p>
      ))}
    </>
  );
}
