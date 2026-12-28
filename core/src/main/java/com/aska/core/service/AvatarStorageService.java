package com.aska.core.service;

import com.aska.core.exception.BadRequestException;
import com.aska.core.exception.NotFoundException;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.*;
import java.util.Locale;
import java.util.UUID;

@Service
public class AvatarStorageService {

    private final Path uploadDir;
    private static final long MAX_SIZE = 5 * 1024 * 1024;
    private static final int MAX_DIMENSION = 5000;
    private static final int AVATAR_DIMENSION = 512;

    public AvatarStorageService(@Value("${avatar.upload-dir}") String uploadDir){
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadDir);
        }catch (IOException ex){
            throw new IllegalStateException("Не удалось создать директорию для аватаров", ex);
        }
    }

    public String save(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Файл не выбран");
        }

        if (file.getSize() > MAX_SIZE) {
            throw new MaxUploadSizeExceededException(MAX_SIZE);
        }

        AvatarImage avatar = decode(file);
        String filename = UUID.randomUUID() + "." + avatar.format();
        Path destination = uploadDir.resolve(filename);
        try (var output = Files.newOutputStream(destination,
                StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE)) {
            Thumbnails.of(avatar.image()).size(AVATAR_DIMENSION, AVATAR_DIMENSION)
                    .outputFormat(avatar.format())
                    .toOutputStream(output);
        } catch (FileAlreadyExistsException ex) {
            throw new IllegalStateException("Файл с таким именем уже существует", ex);
        } catch (IOException | RuntimeException ex) {
            try {
                Files.deleteIfExists(destination);
            } catch (IOException deleteError) {
                ex.addSuppressed(deleteError);
            }
            throw new IllegalStateException("Не удалось сохранить аватар", ex);
        }
        return filename;
    }

    private AvatarImage decode(MultipartFile file){
        try (var input = file.getInputStream(); var imageInput = ImageIO.createImageInputStream(input)) {
            if(imageInput == null){
                throw new BadRequestException("Не удалось прочитать изображение");
            }

            var readers = ImageIO.getImageReaders(imageInput);
            if(!readers.hasNext()){
                if ("image/jpeg".equals(file.getContentType())
                        || "image/png".equals(file.getContentType())){
                    throw new BadRequestException("Не удалось прочитать изображение");
                }
                throw unsupportedFormat();
            }
            var reader = readers.next();
            try{
                String format = switch (reader.getFormatName().toLowerCase(Locale.ROOT)) {
                    case "jpeg", "jpg" -> "jpg";
                    case "png" -> "png";
                    default -> throw unsupportedFormat();
                };
                reader.setInput(imageInput,true,true);
                if (reader.getWidth(0) > MAX_DIMENSION || reader.getHeight(0) > MAX_DIMENSION){
                    throw new BadRequestException("Максимальное разрешение изображения — 5000 × 5000");
                }
                return new AvatarImage(reader.read(0), format);
            }finally {
                reader.dispose();
            }
        }catch (IOException ex){
            throw new BadRequestException("Не удалось прочитать изображение");
        }
    }

    public byte[] read(String filename){
        Path path = resolve(filename);
        if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)){
            throw new NotFoundException("Аватар не найден");
        }
        try{
            return Files.readAllBytes(path);
        }catch (NoSuchFileException ex){
            throw new NotFoundException("Аватар не найден");
        }catch (IOException ex){
            throw new IllegalStateException("Не удалось прочитать аватар", ex);
        }
    }

    public void delete(String filename){
        if (filename == null || filename.isBlank()){
            return;
        }
        try {
            Files.deleteIfExists(resolve(filename));
        }catch (IOException ex){
            throw new IllegalStateException("Не удалось удалить аватар", ex);
        }
    }

    public Path resolve(String filename){
        Path path = uploadDir.resolve(filename).normalize();
        if (!uploadDir.equals(path.getParent())){
            throw new NotFoundException("Аватар не найден");
        }
        return path;
    }

    private static ResponseStatusException unsupportedFormat() {
        return new ResponseStatusException(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Допустимые форматы: JPEG и PNG");
    }

    private record AvatarImage(BufferedImage image, String format) {}
}
