// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.size).toBe(0);
    expect(list.toArray()).toEqual([]);

    list.append('Semifinal');
    list.prepend('Cuartos');
    list.append('Final');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['Cuartos', 'Semifinal', 'Final']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<string>();
    list.append('Cuartos');
    list.append('Semifinal');
    list.append('Final');

    // Índice fuera de rango
    expect(list.removeAt(-1)).toBeUndefined();
    expect(list.removeAt(3)).toBeUndefined();
    expect(list.size).toBe(3);

    // Eliminar del medio
    expect(list.removeAt(1)).toBe('Semifinal');
    expect(list.toArray()).toEqual(['Cuartos', 'Final']);
    expect(list.size).toBe(2);

    // Eliminar primero y último hasta vaciar
    expect(list.removeAt(0)).toBe('Cuartos');
    expect(list.removeAt(0)).toBe('Final');
    expect(list.size).toBe(0);
    expect(list.toArray()).toEqual([]);

    // Sigue funcionando al insertar después de vaciar
    list.append('Nueva Final');
    expect(list.size).toBe(1);
    expect(list.toArray()).toEqual(['Nueva Final']);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.prepend(5);
    expect(list.toArray()).toEqual([5, 10, 20]);
  });
});

describe('Queue (H3.3)', () => {
  it.todo('dequeue devuelve en el mismo orden en que entraron (FIFO)');
  it.todo('dequeue es O(1) con 100.000 elementos');
});

describe('HashTable (H3.4)', () => {
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
});
