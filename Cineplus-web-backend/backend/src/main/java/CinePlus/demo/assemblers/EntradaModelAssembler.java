// EntradaModelAssembler: Agrega enlaces HATEOAS a las respuestas
package CinePlus.demo.assemblers;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.*;
import CinePlus.demo.controller.EntradaControllerV2;
import CinePlus.demo.model.Entrada;
import java.util.Objects;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.stereotype.Component;

@Component
public class EntradaModelAssembler implements RepresentationModelAssembler<Entrada, EntityModel<Entrada>> {

    @Override
    public EntityModel<Entrada> toModel(Entrada entrada) {
        Long entradaId = Objects.requireNonNull(entrada.getId(), "La entrada debe estar guardada antes de generar sus enlaces");
        return EntityModel.of(entrada,
                linkTo(methodOn(EntradaControllerV2.class).getEntradaById(entradaId)).withSelfRel(),
                linkTo(methodOn(EntradaControllerV2.class).getAllEntradas()).withRel("entradas"));
    }
}