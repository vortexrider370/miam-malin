// Crée un compte de test puis arrive sur l'accueil de l'application.
export async function signUp(page, pseudo = 'Testeur', password = 'motdepasse') {
  await page.click('button:has-text("Nouveau compte")');
  await page.fill('#auth-pseudo', pseudo);
  await page.fill('#auth-password', password);
  await page.fill('#auth-confirm', password);
  await page.click('button:has-text("Créer mon compte")');
  await page.waitForSelector('h1:has-text("!")');
}
