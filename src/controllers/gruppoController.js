import { Gruppo, Permesso } from "../models/index.js";
import { HttpError } from "../utility/httpError.js";
import { getPagination } from "../utility/pagination.js";
import { getSorting } from "../utility/sorting.js";
import { Op } from "sequelize";

export const getGruppi = async (req, res, next) => {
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

    const { count, rows } = await Gruppo.findAndCountAll({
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

export const getGruppoById = async (req, res, next) => {
  try {
    const gruppo = await Gruppo.findByPk(req.params.id, {
      include: [
        {
          model: Permesso,
          as: "permessi",
        },
      ],
    });
    if (!gruppo) {
      throw new HttpError("Gruppo non trovato", 404);
    }
    res.status(200).json({ gruppo });
  } catch (err) {
    next(err);
  }
};

export const createGruppo = async (req, res, next) => {
  try {
    const { nome, alias, ordine, icona } = req.body;

    const existing = await Gruppo.findOne({ where: { nome } });
    if (existing) {
      throw new HttpError("Gruppo già esistente", 409);
    }

    const gruppo = await Gruppo.create({ nome, alias, ordine, icona });
    res.status(201).json({ gruppo });
  } catch (err) {
    next(err);
  }
};

export const updateGruppo = async (req, res, next) => {
  try {
    const { nome, alias, ordine, icona } = req.body;
    const gruppo = await Gruppo.findByPk(req.params.id);

    if (!gruppo) {
      throw new HttpError("Gruppo non trovato", 404);
    }

    if (nome !== undefined && nome !== gruppo.nome) {
      const existing = await Gruppo.findOne({ where: { nome } });
      if (existing) {
        throw new HttpError("Gruppo con questo nome già esistente", 409);
      }
      gruppo.nome = nome;
    }

    if (alias !== undefined) {
      gruppo.alias = alias;
    }

    if (ordine !== undefined) {
      gruppo.ordine = ordine;
    }

    if (icona !== undefined) {
      gruppo.icona = icona;
    }

    await gruppo.save();
    res.status(200).json({ gruppo });
  } catch (err) {
    next(err);
  }
};

export const deleteGruppo = async (req, res, next) => {
  try {
    const gruppo = await Gruppo.findByPk(req.params.id);
    if (!gruppo) {
      throw new HttpError("Gruppo non trovato", 404);
    }

    await gruppo.destroy();
    res.status(200).json({ message: "Gruppo eliminato con successo" });
  } catch (err) {
    next(err);
  }
};

