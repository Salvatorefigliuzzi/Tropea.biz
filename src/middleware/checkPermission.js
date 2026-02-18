import { HttpError } from "../utility/httpError.js";
import { Permesso } from "../models/index.js";

/**
 * Middleware per verificare se l'utente loggato ha almeno uno dei permessi richiesti.
 * Supporta singoli permessi o array di permessi.
 * Esempio: checkPermission('posts.create') o checkPermission('posts.create', 'admin.all')
 * 
 * @param {...string|string[]} requiredPermissions - I permessi richiesti (uno o più)
 */
export const checkPermission = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      // Verifica preliminare (anche se isAuth dovrebbe garantirlo)
      if (!req.currentUser) {
        throw new HttpError("Utente non autenticato", 401);
      }

      // Appiattisce l'array nel caso vengano passati array annidati
      const permissionsToCheck = requiredPermissions.flat();

      const user = req.currentUser;

      // Recupera i ruoli dell'utente includendo i permessi associati
      // 'ruoli' è l'alias definito in User.belongsToMany(Ruolo)
      // 'permessi' è l'alias definito in Ruolo.belongsToMany(Permesso)
      const ruoli = await user.getRuoli({
        include: [
          {
            model: Permesso,
            as: "permessi",
          },
        ],
      });

      // Estrae i nomi di tutti i permessi posseduti dall'utente attraverso i suoi ruoli
      const userPermissions = new Set();
      
      for (const ruolo of ruoli) {
        if (ruolo.permessi && Array.isArray(ruolo.permessi)) {
          for (const permesso of ruolo.permessi) {
            userPermissions.add(permesso.nome);
          }
        }
      }

      // Verifica se l'utente possiede ALMENO UNO dei permessi richiesti
      const hasPermission = permissionsToCheck.some(permission => 
        userPermissions.has(permission)
      );

      if (!hasPermission) {
        throw new HttpError(`Accesso negato: mancano i permessi richiesti (${permissionsToCheck.join(", ")})`, 403);
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};
