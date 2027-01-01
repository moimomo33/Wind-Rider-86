"""Écoulement potentiel autour d'une voile (arc de cercle, transformée de Joukowski) + condition de Kutta."""
import numpy as np

EPS = 0.2                      # cambrure : flèche = 2*EPS sur une corde de 4
MU = 1j * EPS
R = np.sqrt(1 + EPS ** 2)
U = 1.0


def gamma(alpha):
    # dW/dz = 0 au bord de fuite z=1 (Kutta)
    a = U * (np.exp(-1j * alpha) - R ** 2 * np.exp(1j * alpha) / (1 - MU) ** 2)
    G = -2 * np.pi * (1 - MU) * a / 1j
    return G.real


def z_of_zeta(zeta):
    s = np.sqrt(zeta * zeta - 4 + 0j)
    z1 = (zeta + s) / 2
    z2 = (zeta - s) / 2
    return np.where(np.abs(z1 - MU) >= np.abs(z2 - MU), z1, z2)


def dWdz(z, alpha, G):
    w = z - MU
    return U * (np.exp(-1j * alpha) - R ** 2 * np.exp(1j * alpha) / w ** 2) + 1j * G / (2 * np.pi * w)


def W(z, alpha, G):
    w = z - MU
    return U * (w * np.exp(-1j * alpha) + R ** 2 * np.exp(1j * alpha) / w) + 1j * G / (2 * np.pi) * np.log(w)


def vel_zeta(zeta, alpha, G):
    """vitesse (vecteur complexe u+iv) dans le plan de la voile"""
    z = z_of_zeta(zeta)
    fp = 1 - 1 / z ** 2
    with np.errstate(all='ignore'):
        v = np.conj(dWdz(z, alpha, G) / fp)
    v = np.where(np.isfinite(v), v, 0)
    sp = np.abs(v)
    cap = 3.2
    v = np.where(sp > cap, v / np.maximum(sp, 1e-9) * cap, v)
    return v


def psi(zeta, alpha, G):
    return np.imag(W(z_of_zeta(zeta), alpha, G))


def psi_plate(alpha, G):
    return np.imag(W(np.array([1 + 0j]), alpha, G))[0]


def sail_pts(n=80):
    """points de l'arc (plan zeta) du mât (-2) à la chute (+2)"""
    th = np.linspace(np.pi, 0, n)
    z = MU + R * np.exp(1j * th)
    # l'arc visible : image du cercle ; on prend la moitié haute qui donne l'arc
    zeta = z + 1 / z
    return zeta
