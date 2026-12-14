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
        <p key={index}>{paragraph}</p>
      ))}
    </>
  );
}
