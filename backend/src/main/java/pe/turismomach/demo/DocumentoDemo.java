package pe.turismomach.demo;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;

/** Imagen claramente falsa para las verificaciones de prueba: nunca un documento real. */
final class DocumentoDemo {

    private DocumentoDemo() {
    }

    static byte[] jpg(String titulo, String nombre) {
        BufferedImage imagen = new BufferedImage(900, 570, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = imagen.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        g.setColor(new Color(232, 238, 245));
        g.fillRect(0, 0, 900, 570);
        g.setColor(new Color(30, 90, 160));
        g.fillRect(0, 0, 900, 90);
        g.setColor(Color.WHITE);
        g.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 34));
        g.drawString(titulo, 40, 58);
        g.setColor(new Color(40, 40, 40));
        g.setFont(new Font(Font.SANS_SERIF, Font.PLAIN, 30));
        g.drawString(nombre, 40, 200);
        g.setColor(new Color(200, 60, 60));
        g.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 44));
        g.drawString("DOCUMENTO DE DEMOSTRACIÓN", 40, 400);
        g.dispose();
        try (ByteArrayOutputStream salida = new ByteArrayOutputStream()) {
            ImageIO.write(imagen, "jpg", salida);
            return salida.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
