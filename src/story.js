// La llave del portón viaja con Alma. Lucero toma la manga paralela entre relevos.
export const chapters=[
 ['Lucero','Suena la campana','Abuela: «¡La creciente! Lleva la llave al potrero alto».','Alma: «¡Lucero! ¡Dije que me siguieras despacio!»'],
 ['Los pastores','El atajo de las copas','Lucero toma la manga baja. Alma esquiva a los perros por las copas.','Salta hacia la liana. Alma se agarra al alcanzarla y se suelta al llegar al otro lado.'],
 ['Colorado','El rey del mercado','El pregonero ata una cinta de feria a la llave. Colorado la reconoce.','Pregonero: «¡Era SU premio!» Un tropiezo basta para que embista.'],
 ['El caimán','Un peaje con dientes','Alma salta al muelle. Al primer chapuzón asoman dos ojos.','Lanchero: «En tierra le ganas. ¡En el agua manda él!»'],
 ['La chigüira','La sombrilla prestada','La lluvia arrecia. Bajo la lona de Alma dormía una chigüira.','Alma: «¡Compartimos al llegar!» La chigüira corre con cada ráfaga.'],
 ['La lechuza','La llave que brilla','La luna enciende un destello en la llave. Una lechuza abandona el alero.','Farolera: «Va por el brillo. ¡Escucha antes de que baje!»'],
 ['El jinete','Correo urgente','Desde la barranca gritan: «¡Falta el pasador del portón!»','El jinete lo trae al galope. En las bajadas quiere adelantar a Alma.'],
 ['Lucero','Todo el mundo al potrero','Alma junta llave y pasador. Lucero la espera junto al terraplén.','Abuela: «¡Primero el toro, luego el cerrojo! Y después… ¡a desayunar!»']
];
export const storyDuration=6.4;
export function storyFrame(seconds){
 return {beat:seconds<3.1?0:1,done:seconds>=storyDuration};
}
