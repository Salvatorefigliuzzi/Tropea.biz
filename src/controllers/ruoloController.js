import { Ruolo, RuoloUtente, User } from "../models/index.js";
import { HttpError } from "../utility/httpError.js";
import { getPagination } from "../utility/pagination.js";
import { getSorting } from "../utility/sorting.js";
import { Op } from "sequelize";

export const getRuoli = async (req, res, next) => {
  try {
    const { page, pageSize, limit, offset } = getPagination(req);
    const { order } = getSorting(req);
    const { search } = req.query;

    // Recupero i ruoli dell'utente corrente per determinare il suo livello (ordine minimo)
    const user = await User.findByPk(req.currentUser.id, {
      include: [
        {
          model: Ruolo,
          as: "ruoli",
        },
      ],
    });

    let minOrder = Number.MAX_SAFE_INTEGER;
    if (user && user.ruoli && user.ruoli.length > 0) {
      user.ruoli.forEach((r) => {
        if (r.ordine < minOrder) {
          minOrder = r.ordine;
        }
      });
    }

    const where = {};
    
    // Filtro per ordine: restituisco solo ruoli con ordine >= al livello dell'utente
    // (ordine più basso numericamente significa privilegio più alto)
    if (minOrder !== Number.MAX_SAFE_INTEGER) {
      where.ordine = { [Op.gte]: minOrder };
    } else {
        // Se l'utente non ha ruoli, per sicurezza non mostriamo nulla (o gestisci diversamente)
        // Impostando un ordine altissimo, non troverà nulla.
        where.ordine = { [Op.gte]: minOrder }; 
    }

    if (search) {
      where[Op.or] = [
        { nome: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Ruolo.findAndCountAll({
      where,
      limit,
      offset,
      order,
    });

    const totalPages = Math.ceil(count / pageSize);

    res.status(200).json({
      pagination: {
        page,
        pageSize,
        totalItems: count,
        totalPages,
        data: rows,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getRuoloById = async (req, res, next) => {
  try {
    const { Permesso, Gruppo } = await import("../models/index.js");
    const ruolo = await Ruolo.findByPk(req.params.id, {
      include: [
        {
          model: Permesso,
          as: "permessi",
          include: [
            {
              model: Gruppo,
              as: "gruppo",
              attributes: ["id", "nome", "alias"],
            },
          ],
        },
      ],
    });
    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }
    res.status(200).json({ ruolo });
  } catch (err) {
    next(err);
  }
};

export const createRuolo = async (req, res, next) => {
  try {
    const { nome, ordine } = req.body;

    const existing = await Ruolo.findOne({ where: { nome } });
    if (existing) {
      throw new HttpError("Ruolo già esistente", 409);
    }

    const payload = { nome };
    if (ordine !== undefined) {
      payload.ordine = ordine;
    }

    const ruolo = await Ruolo.create(payload);
    res.status(201).json({ ruolo });
  } catch (err) {
    next(err);
  }
};

export const updateRuolo = async (req, res, next) => {
  try {
    const { nome, ordine } = req.body;
    const ruolo = await Ruolo.findByPk(req.params.id);

    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }

    if (nome !== undefined) {
      // Controlla duplicati solo se il nome cambia
      if (nome !== ruolo.nome) {
        const existing = await Ruolo.findOne({ where: { nome } });
        if (existing) {
          throw new HttpError("Ruolo con questo nome già esistente", 409);
        }
        ruolo.nome = nome;
      }
    }

    if (ordine !== undefined) {
      ruolo.ordine = ordine;
    }

    await ruolo.save();
    res.status(200).json({ ruolo });
  } catch (err) {
    next(err);
  }
};

export const deleteRuolo = async (req, res, next) => {
  try {
    const ruolo = await Ruolo.findByPk(req.params.id);
    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }

    await ruolo.destroy();
    res.status(200).json({ message: "Ruolo eliminato con successo" });
  } catch (err) {
    next(err);
  }
};

export const assegnaRuoloAUtente = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { ruoloId } = req.body;

    const ruolo = await Ruolo.findByPk(ruoloId);
    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }

    // Check authorization level
    const currentUser = await User.findByPk(req.currentUser.id, {
      include: [{ model: Ruolo, as: "ruoli" }],
    });

    let minOrder = Number.MAX_SAFE_INTEGER;
    if (currentUser && currentUser.ruoli && currentUser.ruoli.length > 0) {
      currentUser.ruoli.forEach((r) => {
        if (r.ordine < minOrder) {
          minOrder = r.ordine;
        }
      });
    }

    if (ruolo.ordine < minOrder) {
      throw new HttpError("Non hai i permessi per assegnare un ruolo di livello superiore al tuo", 403);
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new HttpError("Utente non trovato", 404);
    }

    await user.addRuoli(ruolo);

    res.status(200).json({ message: "Ruolo assegnato allo user" });
  } catch (err) {
    next(err);
  }
};

export const disassegnaRuoloDaUtente = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { ruoloId } = req.body;

    const ruolo = await Ruolo.findByPk(ruoloId);
    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }

    // Check authorization level
    const currentUser = await User.findByPk(req.currentUser.id, {
      include: [{ model: Ruolo, as: "ruoli" }],
    });

    let minOrder = Number.MAX_SAFE_INTEGER;
    if (currentUser && currentUser.ruoli && currentUser.ruoli.length > 0) {
      currentUser.ruoli.forEach((r) => {
        if (r.ordine < minOrder) {
          minOrder = r.ordine;
        }
      });
    }

    if (ruolo.ordine <= minOrder) {
      throw new HttpError("Non hai i permessi per disassegnare un ruolo di livello superiore o pari al tuo", 403);
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new HttpError("Utente non trovato", 404);
    }

    const relazione = await RuoloUtente.findOne({
      where: {
        userId,
        ruoloId,
      },
    });

    if (!relazione) {
      throw new HttpError("Ruolo non assegnato allo user", 404);
    }

    await relazione.destroy();

    res.status(200).json({ message: "Ruolo disassegnato dallo user" });
  } catch (err) {
    next(err);
  }
};

