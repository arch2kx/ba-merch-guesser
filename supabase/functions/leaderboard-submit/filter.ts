import {
  RegExpMatcher,
  englishDataset,
  englishRecommendedTransformers,
} from 'obscenity';

const REJECTED = new Set([
  'abo', 'arabush', 'chingchong', 'chink', 'dyke', 'fag', 'kike',
  'lolicon', 'negro', 'nigger', 'retard', 'spastic', 'tranny',
]);

const matcher = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});

export function filterName(raw: string, extraBlocked: string[] = []): string | null {
  const name = raw.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (!/^[\p{L}\p{M}\p{N} _]*$/u.test(name)) return null;

  // Join spaced-out letters so "a b c" is checked as "abc"
  const joined = name.replace(/_/g, ' ').replace(/(?<=(?:^| )\S) (?=\S(?: |$))/g, '');
  const lower = joined.toLowerCase();
  if (extraBlocked.some(word => word !== '' && lower.includes(word.toLowerCase()))) return null;

  const matches = [name, joined].flatMap(text => matcher.getAllMatches(text));
  const rejected = matches.some(match => {
    const word = englishDataset.getPayloadWithPhraseMetadata(match).phraseMetadata?.originalWord;
    return word !== undefined && REJECTED.has(word);
  });
  if (rejected) return null;

  return matches.length > 0 ? '****' : name;
}
