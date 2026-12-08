package pe.turismomach.compartido.transaccion;

import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Ejecuta algo solo si la transacción actual se revierte. Para deshacer efectos que la base de datos
 * no deshace sola, como los archivos ya subidos de algo que al final no quedó guardado.
 * Sin transacción activa no hace nada: no hay reversión que esperar.
 */
public final class SiSeRevierte {

    private SiSeRevierte() {}

    public static void ejecutar(Runnable accion) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) return;
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int estado) {
                if (estado == STATUS_ROLLED_BACK) accion.run();
            }
        });
    }
}
