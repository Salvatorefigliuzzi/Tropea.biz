import { Permesso, Ruolo, RuoloPermesso, Gruppo } from "../models/index.js";
import { HttpError } from "../utility/httpError.js";
import { getPagination } from "../utility/pagination.js";
import { getSorting } from "../utility/sorting.js";
import { Op } from "sequelize";

export const getPermessi = async (req, res, next) => {
  try {
    const { page, pageSize, limit, offset } = getPagination(req);
    const { order } = getSorting(req);
    const { search } = req.query;

    const where = {};
    if (search) {
      where[Op.or] = [
        { nome: { [Op.like]: `%${search}%` } },
        { alias: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Permesso.findAndCountAll({
      where,
      limit,
      offset,
      order,
      include: [
        {
          model: Gruppo,
          as: "gruppo",
          attributes: ["id", "nome", "alias"],
        },
      ],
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

export const getPermessoById = async (req, res, next) => {
  try {
    const permesso = await Permesso.findByPk(req.params.id, {
      include: [
        {
          model: Gruppo,
          as: "gruppo",
          attributes: ["id", "nome", "alias"],
        },
      ],
    });
    if (!permesso) {
      throw new HttpError("Permesso non trovato", 404);
    }
    res.status(200).json({ permesso });
  } catch (err) {
    next(err);
  }
};

export const createPermesso = async (req, res, next) => {
  try {
    const { nome, alias, gruppoId } = req.body;

    const existing = await Permesso.findOne({ where: { nome } });
    if (existing) {
      throw new HttpError("Permesso già esistente", 409);
    }

    const permesso = await Permesso.create({ nome, alias, gruppoId: gruppoId || null });
    res.status(201).json({ permesso });
  } catch (err) {
    next(err);
  }
};

export const updatePermesso = async (req, res, next) => {
  try {
    const { nome, alias, gruppoId } = req.body;
    const permesso = await Permesso.findByPk(req.params.id);

    if (!permesso) {
      throw new HttpError("Permesso non trovato", 404);
    }

    if (nome !== undefined && nome !== permesso.nome) {
      const existing = await Permesso.findOne({ where: { nome } });
      if (existing) {
        throw new HttpError("Permesso con questo nome già esistente", 409);
      }
      permesso.nome = nome;
    }

    if (alias !== undefined) {
      permesso.alias = alias;
    }

    if (gruppoId !== undefined) {
      permesso.gruppoId = gruppoId || null;
    }

    await permesso.save();
    
    // Ricarica il permesso con il gruppo associato per restituirlo aggiornato
    await permesso.reload({
      include: [
        {
          model: Gruppo,
          as: "gruppo",
          attributes: ["id", "nome", "alias"],
        },
      ],
    });

    res.status(200).json({ permesso });
  } catch (err) {
    next(err);
  }
};

export const deletePermesso = async (req, res, next) => {
  try {
    const permesso = await Permesso.findByPk(req.params.id);
    if (!permesso) {
      throw new HttpError("Permesso non trovato", 404);
    }

    await permesso.destroy();
    res.status(200).json({ message: "Permesso eliminato con successo" });
  } catch (err) {
    next(err);
  }
};

export const assegnaPermessoARuolo = async (req, res, next) => {
  try {
    const { ruoloId } = req.params;
    const { permessoId } = req.body;

    const ruolo = await Ruolo.findByPk(ruoloId);
    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }

    const permesso = await Permesso.findByPk(permessoId);
    if (!permesso) {
      throw new HttpError("Permesso non trovato", 404);
    }

    await ruolo.addPermessi(permesso);

    res.status(200).json({ message: "Permesso assegnato al ruolo" });
  } catch (err) {
    next(err);
  }
};

export const disassegnaPermessoDaRuolo = async (req, res, next) => {
  try {
    const { ruoloId } = req.params;
    const { permessoId } = req.body;

    const ruolo = await Ruolo.findByPk(ruoloId);
    if (!ruolo) {
      throw new HttpError("Ruolo non trovato", 404);
    }

    const permesso = await Permesso.findByPk(permessoId);
    if (!permesso) {
      throw new HttpError("Permesso non trovato", 404);
    }

    const relazione = await RuoloPermesso.findOne({
      where: {
        ruoloId,
        permessoId,
      },
    });

    if (!relazione) {
      throw new HttpError("Permesso non assegnato al ruolo", 404);
    }

    await relazione.destroy();

    res.status(200).json({ message: "Permesso disassegnato dal ruolo" });
  } catch (err) {
    next(err);
  }
};
