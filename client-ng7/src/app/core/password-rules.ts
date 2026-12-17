// Mirrors the server minimum (8 characters) and adds advisory checks for the user.
export function checkPassword(password: string, username: string = ''): string[] {
  const problems: string[] = [];
  if (!password || password.length < 8) { problems.push('Use at least 8 characters'); }
  if (!/[A-Za-z]/.test(password || '') || !/\d/.test(password || '')) { problems.push('Mix letters and digits'); }
  if (username && (password || '').toLowerCase().indexOf(username.toLowerCase()) >= 0) { problems.push('Do not include the username'); }
  return problems;
}
