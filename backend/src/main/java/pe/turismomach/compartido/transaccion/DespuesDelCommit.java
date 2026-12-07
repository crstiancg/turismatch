package pe.turismomach.compartido.transaccion;

import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Ejecuta algo solo cuando la transacción actual se confirma (o ya, si no hay transacción).
 * Para efectos hacia afuera, como empujar por WebSocket: nadie recibe algo que no quedó guardado.
 */
public final class DespuesDelCommit {

    private DespuesDelCommit() {}

    public static void ejecutar(Runnable accion) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            accion.run();
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                accion.run();
            }
        });
    }
}
